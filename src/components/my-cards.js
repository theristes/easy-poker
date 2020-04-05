import React from 'react';
import { makeStyles, Card, Button, Typography, Container, MenuItem, Select } from '@material-ui/core';
import { getCardsPlayer, auth } from '../services/dataaccess';
import DeckCard from './deck-card';

const useStyles = makeStyles({
    cards: {
        backgroundColor: '#EFECCC',
        margin: '10px 2px',
        padding: '10px 10px',
        width: '50%',
        height: 300,
    },

    buttons: {
        width: '70%',
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    select : {
    },

    myCards :  {
        display: 'flex'
    }




})

const MyCards = () => {
    const classes = useStyles();
    const [aposta, setAposta] = React.useState(10);
    const [cartas, setCartas] = React.useState([]);

    React.useEffect(() => {
        const getCartas = () => {
            getCardsPlayer(auth.currentUser.uid).then(v => {
                console.log(v?.cartas);
                setCartas((v?.cartas));
            })
        };
        getCartas();
    },[auth.currentUser.uid])

    const handleChange = (event) => {
       setAposta(event.target.value);
    };

    return <Card className={classes.cards} >
        <Typography variant="h6">Minhas Cartas</Typography>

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
            <Button color="primary" variant="contained">Apostar</Button>
            <Button color="secondary" variant="contained">Dobrar</Button>
            <Button color="secondary" variant="contained">Desistir</Button>
        </Container>
        <Container className={classes.myCards}>
            {cartas.map( (carta, i) => 
                <DeckCard key={i} naipe={carta?.naipe} value={carta?.value} />
            ) }
            
        </Container>
    </Card>
}
export default MyCards;