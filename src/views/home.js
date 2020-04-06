import React from "react";
import Navbar from "../components/navbar";
import Cards from "../components/cards";
import Players from "../components/players";
import MyCards from "../components/my-cards";
import Actions from '../components/actions';
import { auth } from '../services/dataaccess'
import { useAuthState } from "react-firebase-hooks/auth";
import Logs from "../components/logs";
import { makeStyles, Container } from '@material-ui/core'

const useStyles = makeStyles(theme => ({
    loading : {
        display : 'flex',
        flexDirection : 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        alignContent: 'center'
    }
}));
 

const Home = () => {
  const classes = useStyles();
  const  [user, loading, error] = useAuthState(auth);
  return (
    <React.Fragment>
      <Navbar user={user} />
      {!!user && (
        <React.Fragment>
          <MyCards user={user} />
          <Actions />
          <Players />
          <Logs />
          <Cards />
        </React.Fragment>
      )}
      {!!loading && (
        <Container className={classes.loading}>
           'Carregando'
        </Container>
      )}

    {!!error && (
        <Container className={classes.loading}>
          { error.message }
        </Container>
      )}

    </React.Fragment>
  );
};

export default Home;
