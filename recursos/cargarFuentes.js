// Cargar fuentes en el <head>
const head = document.head;

const preconnect1 = document.createElement("link");
preconnect1.rel = "preconnect";
preconnect1.href = "https://fonts.googleapis.com";

const preconnect2 = document.createElement("link");
preconnect2.rel = "preconnect";
preconnect2.href = "https://fonts.gstatic.com";
preconnect2.crossOrigin = "true";

const fontLink1 = document.createElement("link");
fontLink1.rel = "stylesheet";
fontLink1.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap";

const fontLink2 = document.createElement("link");
fontLink2.rel = "stylesheet";
fontLink2.href = "https://fonts.googleapis.com/css2?family=Lora:wght@400;700&family=Playfair+Display:wght@400;700&display=swap";

const fontLink3 = document.createElement("link");
fontLink3.rel = "stylesheet";
fontLink3.href = "https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400..700;1,400..700&family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Zalando+Sans+Expanded:ital,wght@0,200..900;1,200..900&display=swap"

head.appendChild(preconnect1);
head.appendChild(preconnect2);
head.appendChild(fontLink1);
head.appendChild(fontLink2);