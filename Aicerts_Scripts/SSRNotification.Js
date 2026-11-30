
function setSSRReadOnly(executionContext) {
    var formContext = executionContext.getFormContext();

    var statusAttribute =
        formContext.getAttribute("d365dev_status");

    var newStatusAttribute =
        formContext.getAttribute("d365dev_newstatus");

    var isTdrClosed =
        statusAttribute &&
        statusAttribute.getValue() === 605730004;

    var isSalesSupportClosed =
        newStatusAttribute &&
        newStatusAttribute.getValue() === 906420005;

    if (!isTdrClosed && !isSalesSupportClosed) {
        return;
    }

    formContext.ui.controls.forEach(function (control) {
        if (control &&
            typeof control.setDisabled === "function") {
            control.setDisabled(true);
        }
    });

    formContext.ui.setFormNotification(
        "Read only: status is closed",
        "INFO",
        "ssr_readonly_closed"
    );
}
