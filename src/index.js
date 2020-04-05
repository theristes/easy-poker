import React from 'react';
import ReactDOM from 'react-dom';
import { ThemeProvider } from '@material-ui/styles';
import { responsiveFontSizes, colors, createMuiTheme } from '@material-ui/core';
import  Home from './views/home';

const theme = responsiveFontSizes(createMuiTheme({
    palette: {
      
      background: {
        paper:'#FFFFFF',
      },
      primary: {
        main: '#F4C53E',
        secondary: colors.grey[500],
        error: colors.red,
        contrastThreshold: 3,
        tonalOffset: 0.2
      },
      secondary : {
        main: colors.grey[500]
      }
    },
  }));

const App = () => 
    <ThemeProvider theme={theme}>
        <Home/>
    </ThemeProvider>


ReactDOM.render(<App/>, document.querySelector('#root'));
