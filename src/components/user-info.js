import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Popper from '@material-ui/core/Popper';
import Fade from '@material-ui/core/Fade';
import { ExitToApp } from '@material-ui/icons';
import { Avatar, Card, CardContent, Typography, CardActions, Button, Divider, IconButton } from '@material-ui/core';

const useStyles = makeStyles((theme) => ({
    button: {
        margin: theme.spacing(1),
        flexGrow: 1,
      },
    setMargin: {
        marginRight: 20
    },
    root: {
        minWidth: 275,
    },
    title: {
        fontSize: 14,
    },
    pos: {
        marginBottom: 12,
    },
    large: {
        width: theme.spacing(7),
        height: theme.spacing(7),
      },
      small: {
        width: theme.spacing(3),
        height: theme.spacing(3),
      },
}));

const UserInfo = ({ user , onExit}) => {
    const classes = useStyles();
    const [anchorEl, setAnchorEl] = React.useState(null);

    const handlePopper = (event) => {
        setAnchorEl(anchorEl ? null : event.currentTarget);
    };

    const open = Boolean(anchorEl);
    const id = open ? 'transitions-popper' : undefined;

    return (
        <div>
            <IconButton  onClick={handlePopper} className={classes.large}>
                <Avatar className={classes.large} alt="Pic do Usuário" src={user.photoURL}  aria-describedby={id} className={classes.setMargin} onMouseOver={handlePopper}>
                </Avatar>
            </IconButton>
            <Popper id={id} open={open} anchorEl={anchorEl} transition>
                {({ TransitionProps }) => (
                    <Fade {...TransitionProps} timeout={350}>
                        <div className={classes.paper}>
                            <Card className={classes.root}>
                                <CardContent>
                                    <Typography className={classes.title} color="textSecondary" gutterBottom>
                                        Seja bem vindo,
                                    </Typography>
                                    <Typography variant="h5" component="h2">
                                        {user.displayName}
                                    </Typography>
                                    <Typography className={classes.pos} color="textSecondary">
                                        {user.email}
                                    </Typography>
                                    <Typography variant="body2" component="p">
                                        Você está em 1º lugar
                                    </Typography>
                                    <br />
                                    <Divider />
                                </CardContent>
                                <CardActions>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        onClick={onExit}
                                        className={classes.button}
                                        startIcon={<ExitToApp />}>
                                        Sair
                                    </Button>
                                </CardActions>
                            </Card>

                        </div>
                    </Fade>
                )}
            </Popper>
        </div>
    );
}

export default UserInfo;