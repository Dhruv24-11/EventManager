import io from 'socket.io-client'
import { SOCKET_URL } from '../config';

class WSService {

    initializeSocket = async (token) => {
        try {
            this.socket = io(SOCKET_URL, {
                extraHeaders: {
                    Authorization: token,
                }
            });

            console.log("=== Socket Token ===",token);
            
            this.socket.on('connect', (data) => {
                console.log('=== Socket Connected ===', data);
            });

            this.socket.on('disconnect', (data) => {
                console.log('=== Socket Disconnected ===', data);
            });

            this.socket.on('errorMessage', (data) => {
                console.log('=== Socket Error ===', data);
            });
        } catch (error) {
            console.log('Socket is not initialized', error);
        }
    };

    disconnect() {
        this.socket.disconnect();
    }

    emit(event, data = {}, cb) {
        console.log("Data in emit:", data, "Event in emit:", event, "CB in emit:", cb);

        this.socket.emit(event, data, cb)
    }
    on(event, cb) {
        console.log("Event in on:", event, "CB in emit:", cb);
        this.socket.on(event, cb)
    }
    off(event, cb) {
        this.socket.off(event, cb)
    }
    removeListener(listenerName) {
        this.socket.removeListener(listenerName)
    }
}


const socketServices = new WSService()

export default socketServices