from flask import Flask, request, render_template
from flask_socketio import SocketIO, emit
import werkzeug


werkzeug.urls.url_quote = werkzeug.utils.quote 

app = Flask(__name__)
socketio = SocketIO(app, cors_allowed_origins="*")  # Permite conexiones desde cualquier origen

# Almacena las posiciones de los jugadores {id: {x, y}}
players = {}

@socketio.on("connect")
def handle_connect():
    print(f"Cliente conectado: {request.sid}")
    players[request.sid] = {"x": 100, "y": 100}  # Posición inicial
    emit("current_players", players)  # Envía todos los jugadores al nuevo cliente

@socketio.on("player_move")
def handle_player_move(data):
    players[request.sid] = data  # Actualiza posición
    emit("update_players", players, broadcast=True)  # Retransmite a todos

@socketio.on("disconnect")
def handle_disconnect():
    print(f"Cliente desconectado: {request.sid}")
    del players[request.sid]
    emit("update_players", players, broadcast=True)

if __name__ == "__main__":
    socketio.run(app, host="0.0.0.0", port=5001)