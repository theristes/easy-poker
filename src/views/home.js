import React, { useEffect } from "react";
import Navbar from "../components/navbar";
import Cards from "../components/cards";
import Players from "../components/players";
import MyCards from "../components/my-cards";
import Actions from '../components/actions';
import { makeStyles, Container } from "@material-ui/core";
import { addMesa, auth } from '../services/dataaccess'
import { useAuthState } from "react-firebase-hooks/auth";
import Logs from "../components/logs";

const useStyles = makeStyles({
  base: {
    display: "flex",
    flexGrow: 1,
  },
  title: {
    flexGrow: 1,
  },
});

const Home = () => {
  const classes = useStyles();
  const { _, user } = useAuthState(auth);
  return (
    <React.Fragment>
      <Navbar />
      {!!auth.currentUser && (
        <React.Fragment>
          <Container className={classes.base}>
            <MyCards />
            <Actions/>
            <Players />
            <Logs/>
          </Container>
          <Cards />
        </React.Fragment>
      )}
    </React.Fragment>
  );
};

export default Home;
