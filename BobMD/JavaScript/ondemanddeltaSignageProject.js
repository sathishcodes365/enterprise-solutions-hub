// Web resource: bdf_/js/ondemanddelta.js
// Opens the "Signage On Demand Delta" custom page as a centered dialog
// from the Signage Project main grid (view) command bar.

var BDF = BDF || {};
BDF.SignageProject = BDF.SignageProject || {};

BDF.SignageProject.openOnDemandDelta = function (selectedControl) {
    "use strict";

    var pageInput = {
        pageType: "custom",
        name: "bdf_signageondemanddelta_d8be8" // custom page logical name
    };

    var navigationOptions = {
        target: 2,      // 2 = dialog
        position: 1,    // 1 = centered
        width: { value: 650, unit: "px" },
        height: { value: 360, unit: "px" }, // Sized to fit the On Demand Delta custom page.
        title: "On Demand Delta"
    };

    Xrm.Navigation.navigateTo(pageInput, navigationOptions).then(
        function () {
            // Runs when the dialog closes: refresh the grid so new delta records show
            if (selectedControl && typeof selectedControl.refresh === "function") {
                selectedControl.refresh();
            }
        },
        function (error) {
            console.error("On Demand Delta dialog error:", error);
            Xrm.Navigation.openErrorDialog({
                message: "Couldn't open the On Demand Delta dialog. " + (error && error.message ? error.message : "")
            });
        }
    );
};