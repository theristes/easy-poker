import React from 'react';
import PropTypes from 'prop-types';
import { makeStyles, TextField } from '@material-ui/core';


const useStyles = makeStyles({
    setMargin: {
        marginRight: 20
    },
    iconGame : {
        fontSize: 40
    },

});

const NewGameDialog = props => {
    // const classes = useStyles();
    const [value, setValue] = React.useState(1000);
    const { onClose, open } = props;

    const handleClose = () => onClose(value);

    const handleChange = e => setValue(e.target.value)

    return (<Dialog onClose={handleClose} aria-labelledby="simple-dialog-title" open={open}>
                <DialogTitle id="simple-dialog-title">Numero de fichas por Jogador💰</DialogTitle>
                <TextField value={value} onChange={handleChange} ></TextField>
                <Button onClick={handleClose} color="primary">
                    OK
                </Button>
            </Dialog>);
}

const NewGame = ()  => {
    const [open, setOpen] = React.useState(false);
    const classes = useStyles();
    const handleClickOpen = () =>  setOpen(true);
    const handleClose = value => iniciaJogo(value);

    return (
        <React.Fragment>
            <Button
                variant="contained"
                color="primary"
                onClick={handleClickOpen}
                className={classes.setMargin}
                startIcon={<VideogameAsset className={classes.iconGame} />}>
                Novo Jogo
             </Button>
            <NewGameDialog open={open} onClose={handleClose} />
        </React.Fragment>
    );
}

export {NewGame}