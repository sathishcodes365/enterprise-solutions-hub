/**
 * NetCom Sandbox - Appointment (main form)
 * Auto-fills "Proposed LC" and "Proposed SME" from the Required Attendees party list.
 *
 * Written to the Microsoft Client API model for model-driven apps:
 *  - Namespaced functions (no global functions).
 *  - executionContext.getFormContext() (no deprecated Xrm.Page).
 *  - Xrm.WebApi for data access, with OData query values URI-encoded.
 *  - Lookup values set as [{ id, name, entityType }].
 *
 * Registration (Appointment main form -> Events):
 *  - Form library: this web resource
 *  - OnLoad handler: NetCom.Appointment.onLoad
 *    with "Pass execution context as first parameter" ticked.
 *  (OnChange for Required Attendees is added by onLoad, so no separate registration is needed.)
 */

var NetCom = window.NetCom || {};
NetCom.Appointment = NetCom.Appointment || {};

(function () {
    "use strict";

    // ============================ CONFIG ============================
    // Replace every "new_" value with the logical names from your environment.
    var CONFIG = {
        // Appointment columns
        requiredAttendees: "requiredattendees",       // standard party list column
        proposedLc: "d365dev_proposedlc",                 // lookup -> systemuser
        proposedSme: "d365dev_proposedsme",               // lookup -> Instructor

        // Instructor table (SSR solution)
        instructor: {
            entity: "d365dev_instructor",                 // table logical name
            idColumn: "d365dev_instructorid",             // primary key
            nameColumn: "d365dev_name",                   // primary name column
            emailColumn: "d365dev_instructoremail"                  // email column
        },

        // How an LC user is identified (use one or both; set column to "" to disable)
        lcByChoice: {
            column: "ssc_jobtitle",                   // choice column on systemuser
            values: [565930001]                       // option value(s) that mean LC
        },
        lcByText: {
            column: "jobtitle",                       // standard text column on systemuser
            values: ["learning consultant", "lc"]     // lowercase text that means LC
        },

        notificationId: "netcom_proposed_lc_sme_error"
    };
    // ================================================================

    var requestCounter = 0; // makes sure only the latest change writes to the form

    /**
     * Form OnLoad handler.
     * @param {Xrm.Events.EventContext} executionContext
     */
    NetCom.Appointment.onLoad = function (executionContext) {
        var formContext = executionContext.getFormContext();
        var attendees = formContext.getAttribute(CONFIG.requiredAttendees);

        if (!attendees) {
            return; // column is not on this form
        }

        // Script-set values on read-only fields must still be saved
        setSubmitAlways(formContext, CONFIG.proposedLc);
        setSubmitAlways(formContext, CONFIG.proposedSme);

        attendees.addOnChange(NetCom.Appointment.onRequiredAttendeesChange);
    };

    /**
     * OnChange handler for Required Attendees.
     * @param {Xrm.Events.EventContext} executionContext
     */
    NetCom.Appointment.onRequiredAttendeesChange = function (executionContext) {
        var formContext = executionContext.getFormContext();
        var currentRequest = ++requestCounter;
        var parties = formContext.getAttribute(CONFIG.requiredAttendees).getValue() || [];

        formContext.ui.clearFormNotification(CONFIG.notificationId);

        Promise.all(parties.map(getPartyDetails))
            .then(function (details) {
                var lc = null;
                var emails = [];

                details.forEach(function (d) {
                    if (!d) { return; }
                    if (!lc && d.isLc) {
                        lc = { id: d.id, name: d.name, entityType: "systemuser" };
                    }
                    if (d.email) { emails.push(d.email); }
                });

                return findInstructorByEmail(emails).then(function (sme) {
                    return { lc: lc, sme: sme };
                });
            })
            .then(function (result) {
                if (currentRequest !== requestCounter) {
                    return; // a newer change is in progress
                }
                setLookup(formContext, CONFIG.proposedLc, result.lc);
                setLookup(formContext, CONFIG.proposedSme, result.sme);
            })
            .catch(function (error) {
                formContext.ui.setFormNotification(
                    "Could not set Proposed LC / Proposed SME: " + (error && error.message ? error.message : error),
                    "WARNING",
                    CONFIG.notificationId
                );
            });
    };

    /**
     * Returns { id, name, email, isLc } for one party list entry, or null.
     */
    function getPartyDetails(party) {
        // Unresolved email address typed into the field (no record behind it)
        if (!party.id) {
            return Promise.resolve({ email: party.name, isLc: false });
        }

        var id = cleanGuid(party.id);

        // User: Job Title (Proposed LC check) + email (Proposed SME check)
        if (party.entityType === "systemuser") {
            var columns = ["fullname", "internalemailaddress"];
            if (CONFIG.lcByChoice.column) { columns.push(CONFIG.lcByChoice.column); }
            if (CONFIG.lcByText.column) { columns.push(CONFIG.lcByText.column); }

            return Xrm.WebApi.retrieveRecord("systemuser", id, "?$select=" + columns.join(","))
                .then(function (user) {
                    return {
                        id: id,
                        name: user.fullname,
                        email: user.internalemailaddress,
                        isLc: isLcUser(user)
                    };
                });
        }

        // Contact / Account: email only (used for the Proposed SME check; never an LC)
        if (party.entityType === "contact" || party.entityType === "account") {
            return Xrm.WebApi.retrieveRecord(party.entityType, id, "?$select=emailaddress1")
                .then(function (record) {
                    return { email: record.emailaddress1, isLc: false };
                });
        }

        // Any other type is ignored
        return Promise.resolve(null);
    }

    /**
     * True if the user's Job Title (choice or text) marks them as an LC.
     */
    function isLcUser(user) {
        if (CONFIG.lcByChoice.column) {
            var choice = user[CONFIG.lcByChoice.column];
            if (choice !== null && choice !== undefined &&
                CONFIG.lcByChoice.values.indexOf(Number(choice)) !== -1) {
                return true;
            }
        }
        if (CONFIG.lcByText.column) {
            var text = user[CONFIG.lcByText.column];
            if (text && CONFIG.lcByText.values.indexOf(String(text).trim().toLowerCase()) !== -1) {
                return true;
            }
        }
        return false;
    }

    /**
     * Finds the first active Instructor whose email matches one of the given emails.
     * @returns {Promise<{id:string,name:string,entityType:string}|null>}
     */
    function findInstructorByEmail(emails) {
        if (!emails.length) {
            return Promise.resolve(null);
        }

        var ins = CONFIG.instructor;
        var emailFilter = emails.map(function (e) {
            // OData string literal: escape single quotes by doubling them
            return ins.emailColumn + " eq '" + String(e).trim().replace(/'/g, "''") + "'";
        }).join(" or ");

        var filter = "statecode eq 0 and (" + emailFilter + ")";

        var options = "?$select=" + ins.idColumn + "," + ins.nameColumn +
                      "&$filter=" + encodeURIComponent(filter) +
                      "&$top=1";

        return Xrm.WebApi.retrieveMultipleRecords(ins.entity, options)
            .then(function (result) {
                if (!result.entities.length) {
                    return null;
                }
                var rec = result.entities[0];
                return {
                    id: rec[ins.idColumn],
                    name: rec[ins.nameColumn],
                    entityType: ins.entity
                };
            });
    }

    /**
     * Sets a lookup column, or clears it when value is null.
     */
    function setLookup(formContext, columnName, value) {
        var attribute = formContext.getAttribute(columnName);
        if (!attribute) { return; }
        attribute.setValue(value ? [value] : null);
    }

    function setSubmitAlways(formContext, columnName) {
        var attribute = formContext.getAttribute(columnName);
        if (attribute) {
            attribute.setSubmitMode("always");
        }
    }

    function cleanGuid(id) {
        return id.replace(/[{}]/g, "").toLowerCase();
    }
})();