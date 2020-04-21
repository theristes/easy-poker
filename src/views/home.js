import { Container, makeStyles, useRadioGroup } from '@material-ui/core';
import React from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import Actions from '../components/actions';
import Cards from "../components/cards";
import MyCards from "../components/my-cards";
import Navbar from "../components/navbar";
import Players from "../components/players";
import { auth } from '../services/dataaccess';
import  InfoMesa  from '../components/info-mesa';

const useStyles = makeStyles(theme => ({
    loading : {
        display : 'flex',
        flexDirection : 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        alignContent: 'center'
    },
    flexContainer : {
      display: 'flex',
    }
}));
 

const Home = () => {
  const classes = useStyles();
  const [enabled, setEnabled] = React.useState(false);
  const  [user, loading, error] = useAuthState(auth);
  return (
    <React.Fragment>
      <Navbar user={user} setEnabled={setEnabled} enabled={enabled} />
      {!!user && enabled && (
        <React.Fragment>
          <div className={classes.flexContainer}>
            <MyCards user={user} />
            <Cards />
          </div>
          <div className={classes.flexContainer}>
            <Actions user={user}/> 
            <Players/>
          </div>
          <div className={classes.flexContainer}>
            <InfoMesa user={user}/>
          </div>
          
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
