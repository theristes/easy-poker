import React from 'react';
import { makeStyles, Typography } from '@material-ui/core';
import { getMesa } from '../services/dataaccess';

const useStyles = makeStyles({
    base: {
        borderColor:'#FFFFFF',
        borderWidth: '2px',
        borderStyle: 'dashed dashed dashed none',
        margin: '10px 2px',
        padding: '10px 10px',
    },
    title : {
        color: '#FFFFFF'
    },
    centerTitle : {
        color: '#FFFFFF',
        flexGrow: 1,
        textAlign:'end'
    },
});

const InfoMesa = () => {
    const classes = useStyles();
    const [vlMesa, setVlMesa] = React.useState(0);

    React.useEffect( () => {
        const syncCards = async() => getMesa(mesa =>  setVlMesa(mesa.vrMesa));
        return syncCards();
    },[]);

    return <div className={classes.base}>
                <Typography variant="h6" className={classes.title}>Valor da Mesa</Typography>
                <Typography variant="h6" className={classes.centerTitle}>{`${vlMesa} 💰`}</Typography>
            </div>
}

export default InfoMesa;