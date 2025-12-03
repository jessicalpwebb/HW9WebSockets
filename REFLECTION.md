# REFLECTIONS

## Security vulnerabilities in my application

This chat app is a simple demo, so there are a few obvious security gaps. First, the local server uses the `ws://` protocol instead of `wss://`, which means messages are not encrypted in transit. On an untrusted network, someone could potentially sniff or tamper with traffic. There is also no authentication or authorization layer, so anyone who can connect to the WebSocket endpoint can join the chat and impersonate any username they want. On the server, I only do minimal checks like truncating message length and parsing JSON, but there is no real rate limiting or protection against someone spamming large or frequent messages, which could lead to a simple denial-of-service situation. :contentReference[oaicite:0]{index=0}  

On the browser side, I tried to avoid XSS by never injecting raw HTML from user input. When I render messages, I create DOM elements and set their `textContent`, so even if someone types HTML or `<script>` tags, they are displayed as text instead of being executed. 

## What I learned from this exercise

From this assignment I learned how WebSockets create a connection between the browser and the server. On the client side, I got practice using the `WebSocket` API in JavaScript, wiring up `open`, `message`, `error`, and `close` handlers, and updating a live chat UI based on those events. I also learned how to send structured JSON messages that include both a username and the message text, and then style messages differently depending on whether they came from “me” or another user. :contentReference[oaicite:2]{index=2}  

On the server side, I learned how to use the `ws` library in Node.js to accept WebSocket upgrades, track connected clients in a set, and broadcast each incoming message to everyone else in the chat. I also had to troubleshoot why the client wasn’t connecting at first, which forced me to pay attention to details making sure the correct WebSocket URL was used and confirming that the server was actually listening on the expected port. Overall, the project made me much more comfortable with how real-time web apps are structured and how the front end and back end coordinate over a persistent WebSocket connection.
