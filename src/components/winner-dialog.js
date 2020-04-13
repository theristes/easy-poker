import React from 'react';
import { Button, Dialog, Avatar, DialogActions, DialogContent, DialogContentText, DialogTitle, makeStyles } from '@material-ui/core';

const useStyles = makeStyles({
    setMargin: {
        marginRight: 20
    },
    iconGame : {
        fontSize: 40
    },
    large : {
        width: 80,
        height: 80,
        alignSelf: 'center',
    },

});

const WinnerDialog = props => {
    const classes = useStyles();
    const { player, onClose, open } = props;

    const handleClose = () => onClose();

    return (<Dialog onClose={handleClose} aria-labelledby="simple-dialog-title" open={open}>
                <DialogTitle id="simple-dialog-title">Fim da Partida</DialogTitle>
                <DialogContent>
                    <Avatar className={classes.large} alt="Pic do Usuário" src={player.urlPhoto}/>
                <DialogContentText id="alert-dialog-description">
                    {`Vencedor é: ${player.name} 🏆`}
                </DialogContentText>
                </DialogContent>
                <DialogActions>
                <Button variant="contained" onClick={handleClose} color="primary">
                    OK
                </Button>
                </DialogActions>
            </Dialog>);
}

const Winner = ({player})  => {
    const [open, setOpen] = React.useState(!!player);
    const handleClose = () => setOpen(false);
    return (
        <React.Fragment>
            <WinnerDialog open={open} onClose={handleClose} player={player} />
        </React.Fragment>
    );
}

export default Winner;