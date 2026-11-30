function syncStatusWithBpfStage(executionContext) {
    var formContext = executionContext.getFormContext();

    // Add listener ON STAGE CHANGE
    formContext.data.process.addOnStageChange(function () {
        updateStatusBasedOnStage(formContext);
    });

    // Run once on load also
    updateStatusBasedOnStage(formContext);
}

function updateStatusBasedOnStage(formContext) {

    var activeProcess = formContext.data.process;
    if (!activeProcess) return;

    var activeStage = activeProcess.getActiveStage();
    if (!activeStage) return;

    var stageName = activeStage.getName();  // BPF Stage Name
    var statusField = "d365dev_status";
    var subStatusField = "d365dev_substatus";  // <<< your substatus field

    // MAP BPF Stage Names to OptionSet Values
    var statusMapping = {
        "Active": 605730000,
        "Actively Working": 605730001,
        "Scheduled Delivery/Sales Completed": 605730002,
        "Delivery Completed": 605730003,
        "Closed": 605730004
    };

    var newValue = statusMapping[stageName];

    if (newValue === undefined) {
        console.log("No mapping found for BPF Stage: " + stageName);
        return;
    }

    var field = formContext.getAttribute(statusField);
    if (!field) {
        console.log("Status field not found: " + statusField);
        return;
    }

    var currentValue = field.getValue();

    // Update status only if different
    if (currentValue !== newValue) {
        field.setValue(newValue);
        field.setSubmitMode("always");
        console.log("Status updated to OptionSet value: " + newValue);
    }

    // RESET SUBSTATUS TO NULL ON EVERY STAGE CHANGE
    var subField = formContext.getAttribute(subStatusField);
    if (subField) {
        subField.setValue(null);
        subField.setSubmitMode("always");
        console.log("SubStatus field cleared due to stage change.");
    }
}
