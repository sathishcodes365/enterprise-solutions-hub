function activateRecord(primaryControlOrExecutionContext) {


    var formContext;
    if (primaryControlOrExecutionContext && typeof primaryControlOrExecutionContext.getFormContext === "function") {
        formContext = primaryControlOrExecutionContext.getFormContext();
    } else {
        formContext = primaryControlOrExecutionContext;
    }

    var confirmStrings = {
        text: "Are you sure you want to activate this record?",
        title: "Confirm Activation",
        confirmButtonLabel: "OK",
        cancelButtonLabel: "Cancel"
    };

    var confirmOptions = { height: 200, width: 450 };

    // Confirm popup dikhana (same jaisa screenshot me hai)
    Xrm.Navigation.openConfirmDialog(confirmStrings, confirmOptions).then(
        function (result) {
            if (result.confirmed) {
                // OK click hua -> Reactivate + BPF stage reset
                reactivateAndResetStage(formContext);
            } else {
                console.log("Activation cancelled by user.");
            }
        },
        function (error) {
            console.log("Confirm dialog error: " + error.message);
        }
    );
}

function reactivateAndResetStage(formContext) {

    var entityName = formContext.data.entity.getEntityName();
    var recordId = formContext.data.entity.getId().replace("{", "").replace("}", "");

    var updateData = {};
    updateData.statecode = 0;   // 0 = Active
    updateData.statuscode = 1;
    updateData.d365dev_status = 605730000;
    updateData.d365dev_newstatus = 906420000;  // Default "Active" status reason

    Xrm.WebApi.updateRecord(entityName, recordId, updateData).then(
        function () {
            console.log("Record reactivated successfully 1.");

            formContext.data.refresh(false).then(
                function () {
                    reactivateProcessInstance(formContext);
                },
                function (error) {
                    console.log("Form refresh error: " + error.message);
                }
            );
        },
        function (error) {
            console.log("Reactivation error: " + error.message);
            Xrm.Navigation.openAlertDialog({ text: "An error occurred while activating the record.: " + error.message });
        }
    );
}

function reactivateProcessInstance(formContext) {

    var processManager = formContext.data.process;

    if (!processManager) {
        console.log("Process (BPF) is not enabled on this form.");
        return;
    }

    if (processManager.getStatus() === "active") {
        setFirstStage(formContext);              // already active → go straight to stage reset
    } else {
        processManager.setStatus("active", function (status) {
            console.log("BPF process status set to: " + status);
            setFirstStage(formContext);
        });
    }
}

function setFirstStage(formContext) {

    var processManager = formContext.data.process;

    if (!processManager) {
        console.log("Process (BPF) is not enabled on this form.");
        return;
    }

    var activeProcess = processManager.getActiveProcess();

    if (!activeProcess) {
        console.log("No active BPF process found.");
        return;
    }

    var stages = activeProcess.getStages();

    if (stages && stages.getLength() > 0) {
        var firstStage = stages.get(0); // Sabse pehla stage (jaise "Active")

        processManager.setActiveStage(firstStage.getId(), function (result) {
            if (result === "success") {
                console.log("BPF stage reset to first stage successfully.");
                formContext.data.refresh(false);
            } else {
                console.log("Failed to reset BPF stage. Result: " + result);
            }
        });
    } else {
        console.log("No stages found in active process.");
    }
}

function showActivateButton(primaryControlOrExecutionContext) {

    var formContext;
    if (primaryControlOrExecutionContext && typeof primaryControlOrExecutionContext.getFormContext === "function") {
        formContext = primaryControlOrExecutionContext.getFormContext();
    } else {
        formContext = primaryControlOrExecutionContext;
    }

    var statusAttr = formContext.getAttribute("d365dev_status");

    if (!statusAttr) {
        return false;
    }

    var currentStatusValue = statusAttr.getValue();

    var CLOSED_STATUS_VALUE = 605730004;

    return currentStatusValue === CLOSED_STATUS_VALUE;
}
