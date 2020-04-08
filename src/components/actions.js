import React from 'react';
import { getPlayer, pagarPlayer, aumentarPlayer, desistirPlayer, mostrarCartasPlayer, getMesa, nextPlayer } from '../services/dataaccess';
import { Select, makeStyles, Typography, MenuItem, Button, TextField } from '@material-ui/core';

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
    textAposta: {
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
    const [vrTurno, setVrTurno] = React.useState(0);
    const [vrMenorBolso, setMenorBolso] = React.useState(0);

    const [player,setPlayer] = React.useState({});

    React.useEffect(() => {
        const syncPlayer = async () => {
            getPlayer(user.uid, value => setPlayer(value));
        }
        syncPlayer();
    }, [user.uid]);

    React.useEffect( () => {
        const syncCards = async() => getMesa(mesa =>  {
            setVrTurno(mesa.vrTurno);
            setMenorBolso(mesa.vrMenorBolso);
        })
        return syncCards();
    },[]);

     const handleAumentar = () => {
        if (aposta > vrMenorBolso) {
            alert(`Valor da aposta não pode ser maior do que ${vrMenorBolso}`)
        } else {
            aumentarPlayer(user.uid, aposta);
        }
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
    const handleContinuar = () => {
        nextPlayer();
    }
     
    const handleChangeAposta = (e) => {
        setAposta(e.target.value);
    }
    return <div className={classes.base} >
                <Typography variant="h6"  className={classes.title} >Ações</Typography>
                <div className={classes.buttons}>
                    <TextField value={aposta}  disabled={!player?.meuTurno} className={classes.textAposta} onChange={handleChangeAposta}  ></TextField>
                    <Button className={classes.button} onClick={handleAumentar} disabled={!player?.meuTurno} color="primary" variant="contained">Aumentar</Button>
                    <Button className={classes.button} onClick={handleContinuar} disabled={!(player?.meuTurno && player?.vrApostado === vrTurno)} color="secondary" variant="contained">Continuar</Button>
                    <Button className={classes.button} onClick={handlePagar} disabled={!(player?.meuTurno && player?.vrApostado !== vrTurno)} color="secondary" variant="contained">Pagar</Button>
                    <Button className={classes.button} onClick={handleDesistir} disabled={!player?.meuTurno} color="secondary" variant="contained">Desistir</Button>
                    <Button className={classes.button} onClick={handleMostrarCartas} disabled={player?.mostrarCartas} color="secondary" variant="contained">Mostrar Cartas</Button>
                </div>
            </div>
}

export default Actions;