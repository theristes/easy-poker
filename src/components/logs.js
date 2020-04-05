import React from 'react';
import { makeStyles, Card, Typography, ListItem, ListItemAvatar, ListItemText, Avatar } from '@material-ui/core';
import { List } from '@material-ui/icons';

const useStyles = makeStyles(theme => ({
    base: {
        display: 'float',
        margin: '10px 2px',
        padding: '10px 10px',
        height: 550,
        width: 220,
        left: 1170,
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
    button: {
        width: 200,
        marginTop: 10
    },
    inline: {
      display: 'inline',
    },
    select: {
        width: 200,
        marginTop: 10
    },
    subtitle: {
        marginTop: 4,
        fontFamily: theme.typography.fontFamily,
        fontSize: 16,
    }
}))

const Log = ({classes, data}) =>  <ListItem alignItems="flex-start">
      <ListItemAvatar>
        <Avatar alt="Usuário" src={data.player.urlPhoto}/>
      </ListItemAvatar>
      <ListItemText
        primary={data.titulo}
        secondary={
          <React.Fragment>
            <Typography
              component="span"
              variant="body2"
              className={classes.inline}
              color="textPrimary">
                {data.player.displayName}
            </Typography>
            {data.mensagem}
          </React.Fragment>
        }
      />
    </ListItem>;


const Logs = () => {
    const classes = useStyles();
    const [logs, setLogs] = React.useState([]);

    React.useEffect(() => {
        setLogs([]);
    }, []);

    return <Card className={classes.base} >
                <Typography variant="h6">Logs</Typography>
                <List>
                    {logs?.map && logs.map((log, i) =>
                        <Log classes={classes} key={i} data={log}/> )}
                </List>
            </Card>
}

export default Logs;