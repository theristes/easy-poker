import React from 'react';
import { VideogameAsset } from '@material-ui/icons'
import { makeStyles, TextField, Dialog, Button, DialogTitle, DialogActions, DialogContent, DialogContentText } from '@material-ui/core';
import { iniciaJogo } from '../services/dataaccess';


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
                <DialogTitle id="simple-dialog-title">Novo Jogo</DialogTitle>
                <DialogContent>
                <DialogContentText id="alert-dialog-description">
                    Numero de fichas por Player <span role='img' aria-label="grana">💰</span>
                <TextField value={value} onChange={handleChange} ></TextField>
                </DialogContentText>
                </DialogContent>
                <DialogActions>
                <Button variant="contained" onClick={handleClose} color="primary">
                    OK
                </Button>
                </DialogActions>
            </Dialog>);
}

const NewGame = ()  => {
    const [open, setOpen] = React.useState(false);
    const classes = useStyles();
    const handleClickOpen = () =>  setOpen(true);
    const handleClose = value => { iniciaJogo(value); setOpen(false) };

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

export default NewGame;