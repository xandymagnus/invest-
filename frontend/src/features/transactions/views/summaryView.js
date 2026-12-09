/*
Create the result display logic
*/
const result = document.getElementById("result");

export function displayBalance(total) {
    result.innerText = `Total: ${total.toFixed(2)}`;
}