import React from 'react';
import { makeStyles, Typography } from '@material-ui/core';
import { getMesa, getPlayer } from '../services/dataaccess';

const useStyles = makeStyles({
    base: {
        borderColor:'#FFFFFF',
        borderWidth: '2px',
        borderStyle: 'dashed dashed dashed none',
        margin: '10px 2px',
        padding: '10px 10px',

        display: 'flex',
        flexDirection: 'column',
        flexWrap: 'nowrap',
        justifyContent: 'space-around',
        alignItems: 'stretch',
        alignContent: 'stretch'

    },
    title : {
        color: '#FFFFFF'
    },
    centerTitle : {
        color: '#FFFFFF',
        flexGrow: 1,
        textAlign:'end'
    },

    titleYellow : {
        color: '#F4C53E'
    },
    centerTitleYellow : {
        color: '#F4C53E',
        flexGrow: 1,
        textAlign:'end'
    },
});

const InfoMesa = ({user}) => {
    const classes = useStyles();
    const [vrMesa, setVrMesa] = React.useState(0);
    const [vrBolso, setVrBolso] = React.useState(0);
    const [vrTurno, setVrTurno] = React.useState(0);

    React.useEffect( () => {
        const syncCards = async() => getMesa(mesa =>  {
            setVrMesa(mesa.vrMesa);
            setVrTurno(mesa.vrTurno)
        })
        return syncCards();
    },[]);

    React.useEffect(() => {
        const syncPlayer = async () => {
            getPlayer(user.uid, value => setVrBolso(value.vrBolso));
        }
        syncPlayer();
    }, [user.uid]);

    return <div className={classes.base}>
                <Typography variant="h6" className={classes.title}>Tota de Apostas</Typography>
                <Typography variant="h6" className={classes.centerTitle}>{`${vrMesa} 💰`}</Typography>
                <Typography variant="h6" className={classes.title}>Valor da Rodada</Typography>
                <Typography variant="h6" className={classes.centerTitle}>{`${vrTurno} 💰`}</Typography>
                <Typography variant="h6" className={classes.titleYellow}>Minhas Fichas</Typography>
                <Typography variant="h6" className={classes.centerTitleYellow}>{`${vrBolso} 💰`}</Typography>
            </div>
}

export default InfoMesa;