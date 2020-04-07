import React from 'react';
import { nextPlayer, auth, getPlayer, pagarPlayer, aumentarPlayer, desistirPlayer } from '../services/dataaccess';
import {Container, Select, makeStyles, Card, Typography, MenuItem, Button } from '@material-ui/core';

const useStyles = makeStyles(theme => ({
    base: {
        display: 'float',
        margin: '10px 2px',
        padding: '10px 10px',
        height: 250,
        width: 220,
        left: 900,
        top: 100,
        position: 'absolute'
    },
    buttons: {
        display: 'flex',
        flexDirection: 'column',
        flexWrap: 'nowrap',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    button : {
        width: 200,
        marginTop: 10
    },
    select: {
        width: 200,
        marginTop: 10
    },
    subtitle : {
        marginTop: 4,
        fontFamily: theme.typography.fontFamily,
        fontSize: 16,
    }
}))

const Actions = () => {
    const classes = useStyles();
    const [aposta, setAposta] = React.useState(10);
    const [player,setPlayer] = React.useState({});

    React.useEffect(() => {
        const syncPlayer = async () => {
            getPlayer(auth.currentUser.uid, value => setPlayer(value));
        }
        syncPlayer();
    }, []);
    
    const handleChange = (event) => {
        setAposta(event.target.value);
     };

     const handleAumentar = () => {
        aumentarPlayer(auth.currentUser.uid, aposta);
     }

     const handlePagar = () => {
         pagarPlayer(auth.currentUser.uid);
     }

     const handleDesistir = () => {
         desistirPlayer(auth.currentUser.uid);
     }
     
    return <Card className={classes.base} >
        <Typography variant="h6">Ações</Typography>
        <Container className={classes.buttons}>
            <Select
                className={classes.select}
                labelId="label-select-apostas"
                id="select-apostas"
                value={aposta}
                onChange={handleChange}>
                <MenuItem value={10}>10</MenuItem>
                <MenuItem value={50}>50</MenuItem>
                <MenuItem value={100}>100</MenuItem>
                <MenuItem value={300}>300</MenuItem>
                <MenuItem value={0}>All in</MenuItem>
            </Select>
            <Button className={classes.button} onClick={handleAumentar} disabled={!player?.meuTurno} color="primary" variant="contained">Aumentar</Button>
            <Button className={classes.button} onClick={handlePagar} disabled={!player?.meuTurno} color="secondary" variant="contained">Pagar</Button>
            <Button className={classes.button} onClick={handleDesistir} disabled={!player?.meuTurno} color="secondary" variant="contained">Desistir</Button>
            <Typography className={classes.subtitle}  variant="subtitle1">{`Total fichas: ${player?.vrBolso} 💰`}</Typography>
        </Container>
    </Card>
}

export default Actions;