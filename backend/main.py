from flask import Flask, request, jsonify
from flask_socketio import SocketIO, emit
from models import db, Alerta

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///alertas.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

# Inicializa o SocketIO
socketio = SocketIO(app, cors_allowed_origins="*")  

# Cria o banco e as tabelas se não existirem
with app.app_context():
    db.create_all()

# Rota GET - listar alertas
@app.route('/alertas', methods=['GET'])
def listar_alertas():
    alertas = Alerta.query.all()
    return jsonify([a.to_dict() for a in alertas]), 200

# Rota POST - criar alerta
@app.route('/alertas', methods=['POST'])
def criar_alerta():
    data = request.get_json()

    if not data or 'tipo' not in data or 'descricao' not in data or 'endereco' not in data:
        return jsonify({"erro": "Campos 'tipo', 'descricao' e 'endereco' são obrigatórios"}), 400

    novo_alerta = Alerta(tipo=data['tipo'], descricao=data['descricao'], endereco=data['endereco'])
    db.session.add(novo_alerta)
    db.session.commit()

    alerta_dict = novo_alerta.to_dict()

    # Emite um evento para todos os clientes conectados
    socketio.emit('novo_alerta', alerta_dict)

    return jsonify(alerta_dict), 201


@app.route('/alertas/<int:id>', methods=['DELETE'])
def excluir_alerta(id):
    alerta = Alerta.query.get(id)

    if not alerta:
        return jsonify({"erro": "Alerta não encontrado"}), 404

    db.session.delete(alerta)
    db.session.commit()

    return jsonify({"mensagem": f"Alerta {id} excluído com sucesso"}), 200

# Evento de conexão
@socketio.on('connect')
def handle_connect():
    print('Cliente conectado!')

# Evento de desconexão
@socketio.on('disconnect')
def handle_disconnect():
    print('Cliente desconectado!')

if __name__ == '__main__':
    socketio.run(app, host='0.0.0.0', port=5050, debug=True)
