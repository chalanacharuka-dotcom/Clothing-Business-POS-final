
let customerList = JSON.parse(localStorage.getItem("customerList")) || [];

function AddCustomerOnAction() {
    let customer = {
        name: document.getElementById("cname").value,
        gender: document.getElementById("gender").value,
        phoneNumber: document.getElementById("phoneNumber").value,
        age: document.getElementById("age").value
    };

    customerList.push(customer);
    localStorage.setItem("customerList", JSON.stringify(customerList));
}

