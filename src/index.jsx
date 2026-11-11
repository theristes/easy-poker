import { createMuiTheme, ThemeProvider } from "@material-ui/core/styles";
import ReactDOM from "react-dom";
import "./styles.css";
import Home from "./views/home.jsx";

const theme = createMuiTheme({
  palette: {
    primary: { main: "#edbd45" },
    secondary: { main: "#b6d8cf" },
  },
  typography: { fontFamily: '"Trebuchet MS", sans-serif' },
  shape: { borderRadius: 4 },
});

ReactDOM.render(
  <ThemeProvider theme={theme}><Home /></ThemeProvider>,
  document.getElementById("root"),
);