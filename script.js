const nameInput = document.getElementById("name");
const greeting = document.getElementById("greeting");

function sayHello() {
  const name = nameInput.value.trim();
  greeting.textContent = name ? `Hello, ${name}!` : "Hello, world!";
}

document.getElementById("say-hello").addEventListener("click", sayHello);
nameInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") sayHello();
});
