import React from 'react';
import { makeStyles, Typography, Container } from '@material-ui/core';
import { delPlayer, listPlayer } from '../services/dataaccess';
import Player from './player';

const useStyles = makeStyles({
    base: {
        borderColor:'#FFFFFF',
        borderWidth: '2px',
        borderStyle: 'none dashed dashed dashed',
        padding: '10px 10px',
        flexGrow: 1,
    },

    myPlayers: {
        display: 'flex',
	    flexdirection: 'row',
	    flexWrap: 'nowrap',
	    alignItems: 'center',
        alignContent: 'space-around',
        padding: '10px 10px'
    },

    title: {
        color: '#FFFFFF'
    },

    divider: {
        backgroundColor: '#FFFFFF',
        flexGrow: 1
    }

});

const Players = () => {
    const classes = useStyles();
    const [players, setPlayers] = React.useState([]);
    React.useEffect( () => {
        const syncPlayers = async() => {
            listPlayer(setPlayers);
        }
        syncPlayers();
    },[]);

    const deletePlayer = (uid) => () => {
        delPlayer(uid,setPlayers);
    }
    return <div className={classes.base}>
        <Typography variant="h6" className={classes.title}>Players</Typography>
        <Container className={classes.myPlayers}>
            {players?.map && players.map((player, i) =>
                <Player user={player} deletePlayer={deletePlayer(player.uid)} key={i} />
            )}
        </Container>
        
    </div>
}
export default Players;