import React, {Component} from 'react';
import './App.css';
import {Game as PhaserGame} from 'phaser';
import GameContainer from './GameContainer';

interface AppState {
    game: PhaserGame | null;
}

class App extends Component<object, AppState> {
    state = {game: null};

    initializeGame(game: PhaserGame) {
        this.setState({game});
    }

    render() {
        return (
            <div className="App">
                <h1>{
                    this.state.game ?
                        this.state.game.config.gameTitle
                        :
                        ''
                }</h1>
                <GameContainer
                    game={this.state.game}
                    initializeGame={this.initializeGame.bind(this)}
                />
            </div>
        );
    }
}

export default App;
