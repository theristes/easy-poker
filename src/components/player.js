import { Avatar, Badge, makeStyles, Typography } from '@material-ui/core';
import React from 'react';
import DeckCard from './mini-deck-card';

const useStyles = makeStyles({
 
    base : {
        borderColor:'#FFFFFF',
        borderWidth: '2px',
        borderStyle: 'dashed',
        display: 'flex',
        flexDirection: 'column',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        alignContent: 'flex-start',
        marginLeft: 10,
        padding: 10,
    }, baseLight : {
        backgroundColor:'#F4C53E',
        borderColor:'#FFFFFF',
        borderWidth: '2px',
        borderStyle: 'dashed',
        display: 'flex',
        flexDirection: 'column',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        alignContent: 'flex-start',
        marginLeft: 10,
        padding: 10,
    }, large : {
        width: 80,
        height: 80  
    },
    vrBolso: {
        margin: 'auto',
        fontSize: 15,
        color: '#FFFFFF'
    },
    miniDecks : {
        display: 'flex'
    }
})


const Player = ({user, deletePlayer}) => {
    const classes = useStyles();
    return  <div className={!user?.meuTurno ? classes.base : classes.baseLight }>
                <Badge badgeContent="❌" onClick={deletePlayer} style={{paddingRight: '5px'}} >
                    <Avatar className={classes.large} alt="Pic do Usuário" src={user.urlPhoto}>
                    </Avatar>
                </Badge>
                <Typography className={classes.vrBolso} component="subtitle1" >{`${user.vrBolso}💰`}</Typography>
                <div className={classes.miniDecks}>
                    {user.cartas?.map && user.cartas.map((carta, i) =>
                        (user.mostrarCartas) ? 
                            <DeckCard key={i} naipe={carta?.naipe} value={carta?.value} /> :
                            <DeckCard key={i} naipe='?' value="#" /> 
                    )}
                </div>
            </div>
}


export default Player