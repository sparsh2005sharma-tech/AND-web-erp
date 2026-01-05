import { createRoot } from "react-dom/client";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/macondo";
import "./index.css";
import App from "./App.jsx";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import store, { persistor } from "./redux/store";
import { BrowserRouter } from "react-router-dom";

if (import.meta.env.PROD) {
  console.log = () => {};
  console.debug = () => {};
  console.info = () => {};
  console.warn = () => {};
}


// window.onerror = function (message, source, lineno, colno, error) {
//   showErrorOnScreen(error || message);
// };

// window.onunhandledrejection = function (event) {
//   showErrorOnScreen(event.reason);
// };

// function showErrorOnScreen(error) {
//   const el = document.createElement('div');
//   el.style = 'position:fixed;top:0;left:0;width:100%;background:red;color:white;padding:1em;z-index:9999;font-family:monospace;';
//   el.innerText = 'Error: ' + (error?.message || error);
//   document.body.appendChild(el);
// }


createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </PersistGate>
  </Provider>
);
