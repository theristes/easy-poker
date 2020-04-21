import React from "react";
import {
  Snackbar,
  SnackbarContent,
  IconButton,
  makeStyles,
} from "@material-ui/core";
import { Close } from "@material-ui/icons";

const useStyles = makeStyles({
  successContent: {
    backgroundColor: "#1F8511",
  },
  errorContent: {
    backgroundColor: "#F42511",
  },
});

const AlertMessage = ({ className, text }) => {
  const [message, setMessage] = React.useState(text);
  React.useEffect(() => setMessage(text), [text]);
  return (
    <Snackbar
      anchorOrigin={{ vertical: "top", horizontal: "center" }}
      open={Boolean(message)}
      autoHideDuration={3000}
      onClose={() => setMessage(null)}
    >
      <SnackbarContent
        className={className}
        contentprops={{ "aria-describedby": "message-id" }}
        onClose={() => setMessage(null)}
        message={message}
        action={[
          <IconButton
            key="close"
            aria-label="Close"
            color="inherit"
            onClick={() => setMessage(null)}
          >
            <Close />
          </IconButton>,
        ]}
      ></SnackbarContent>
    </Snackbar>
  );
};

const SuccessMessage = ({ message }) => {
  const classes = useStyles();
  return <AlertMessage className={classes.successContent} text={message} />;
};

const ErrorMessage = ({ message }) => {
  const classes = useStyles();
  return <AlertMessage className={classes.errorContent} text={message} />;
};

export { SuccessMessage, ErrorMessage };
