import {makeStyles } from '@material-ui/core';
import React from "react";
import Actions from '../components/actions';
import Cards from "../components/cards";
import InfoMesa from '../components/info-mesa';
import MyCards from "../components/my-cards";
import Navbar from "../components/navbar";
import Players from "../components/players";
import { getMesa } from '../services/dataaccess';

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
  const [user, setUser] = React.useState(false);
  const [jogoIniciado, setJogoIniciado] = React.useState(false);

  const syncMesa = () => getMesa((mesa) => setJogoIniciado(mesa.jogoIniciado));

  React.useEffect(() => {
    syncMesa();
  },[])

  return (
    <React.Fragment>
      <Navbar user={user} setUser={setUser} />
      {!!user && (
        <React.Fragment>
          <div className={classes.flexContainer}>
            <MyCards user={user} jogoIniciado={jogoIniciado} />
            <Cards jogoIniciado={jogoIniciado}/>
          </div>
          <div className={classes.flexContainer}>
            <Actions user={user}/> 
            <Players/>
          </div>
          <div className={classes.flexContainer} >
            <InfoMesa user={user}  jogoIniciado={jogoIniciado}/>
          </div>
          
        </React.Fragment>
      )}

    </React.Fragment>
  );
};

export default Home;
