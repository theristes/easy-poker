import React from 'react';
import Navbar from '../components/navbar';
import Cards from '../components/cards';
import Players from '../components/players';
import MyCards from '../components/my-cards';
import DataAcess from '../services/dataaccess';

const Home = () => 
    <React.Fragment>
        <Navbar/>
        <div style={{display: 'flex'}}>
            <MyCards/>
            <Players/>
        </div>
        <Cards/>
    </React.Fragment>

export default Home