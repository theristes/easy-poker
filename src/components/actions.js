import React from 'react';
import { getPlayer, pagarPlayer, aumentarPlayer, desistirPlayer, mostrarCartasPlayer } from '../services/dataaccess';
import { Select, makeStyles, Typography, MenuItem, Button } from '@material-ui/core';

const useStyles = makeStyles(theme => ({
    base: {
        borderColor:'#FFFFFF',
        borderWidth: '2px',
        borderStyle: 'none none dashed dashed',
        // margin: '10px 0px',
        padding: '10px 10px',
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
        marginTop: 10,
        backgroundColor: '#FFFFFF'
    },
    subtitle : {
        marginTop: 4,
        fontFamily: theme.typography.fontFamily,
        fontSize: 16,
    },
    title: { color: '#FFFFFF' }
}))

const Actions = ({user}) => {
    const classes = useStyles();
    const [aposta, setAposta] = React.useState(10);
    const [player,setPlayer] = React.useState({});

    React.useEffect(() => {
        const syncPlayer = async () => {
            getPlayer(user.uid, value => setPlayer(value));
        }
        syncPlayer();
    }, [user.uid]);
    
    const handleChange = (event) => {
        setAposta(event.target.value);
     };

     const handleAumentar = () => {
        aumentarPlayer(user.uid, aposta);
     }

     const handlePagar = () => {
         pagarPlayer(user.uid);
     }

     const handleDesistir = () => {
         desistirPlayer(user.uid);
     }

     const handleMostrarCartas = () => {
        mostrarCartasPlayer(user.uid);
    }
    
     
    return <div className={classes.base} >
                <Typography variant="h6"  className={classes.title} >Ações</Typography>
                <div className={classes.buttons}>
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
                    <Button className={classes.button} onClick={handleMostrarCartas} disabled={player?.mostrarCartas} color="secondary" variant="contained">Mostrar Cartas</Button>
                </div>
            </div>
}

export default Actions;