import React from 'react';
import {Container, makeStyles, Card, Typography, Avatar, Badge, } from '@material-ui/core';
import {listPlayer, delPlayer } from '../services/dataaccess'
const useStyles = makeStyles(theme => ({
    base: {
        
        display: 'float',
        margin: '10px 2px',
        padding: '10px 10px',
        height: 250,
        width: 220,
        left: 900,
        top: 400,
        position: 'absolute'
    },
    buttons: {
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    large : {
        width: 60,
        height: 60  
    },
    valor: {
        fontFamily: theme.typography.fontFamily,
    },
    users : {      
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
    }
}))

const Players = () => {
    const classes = useStyles();
    const [players, setPlayers] = React.useState([]);
    React.useEffect( () => {
        const syncPlayers = async() => {
            // const values = await listPlayer();
            listPlayer(setPlayers);
        }
        syncPlayers();
    },[]);

    const deletePlayer = (uid) => () => {
        delPlayer(uid,setPlayers);
    }

    return <Card className={classes.base} >
        <Typography variant="h6">Players</Typography>
        <Container className={classes.buttons}>
        {players?.map && players.map((user, i) =>
        <div className={classes.users} key={i} >
            <Badge badgeContent="❌" onClick={deletePlayer(user.UID)} style={{paddingRight: '5px'}} >
                <Avatar className={classes.large} alt="Pic do Usuário" src={user.urlPhoto}>
                </Avatar>
            </Badge>
            <span className={classes.valor} >{`${user.vrBolso}💰`}</span>
            </div>
        )}
        </Container>
    </Card>
}

export default Players;