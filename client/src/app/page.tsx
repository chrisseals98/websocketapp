'use client'
import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

type Message = {
  user: string;
  message: string;
  time: Date;
}

export default function Home() {

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>("");
  const [user, setUser] = useState<string>("");
  const ws = useRef<Socket | null>(null);

  function connect() {
    if (ws.current && user) {
      return;
    } else {
      const socket = io('http://localhost:4000');
      socket.auth = {
        user: user
      };

      ws.current = socket;

      socket.on('message', (message) => {
        setMessages((prevMessages) => [...prevMessages, {
          user: message.user,
          message: message.message,
          time: new Date(message.time)
        }]);
      });
    }
  }

  function sendMessage() {
    if (ws.current && input) {
      ws.current.emit('message', input);
      setInput("");
    }
  }

  return (
    <>
      <h1>Welcome to <i>THE</i> chat room</h1>
      {ws.current ?
        (
          <div className="chat-window">
            <ul>
              {messages.map((message, index) => (
                <li key={index}>{message.time.toLocaleTimeString()} - {message.user}: {message.message}</li>
              ))}
            </ul>
            <div className="row">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' ? sendMessage() : null}
              />
              <button onClick={sendMessage}>Send</button>
            </div>
          </div>
        ) : (
          <div className="chat-window">
            <h2>Please enter a username to log on with</h2>
            <input
              type="text"
              value={user}
              onChange={e => setUser(e.target.value)}
              onKeyDown={e => e.key === 'Enter' ? connect() : null}
            />
            <button onClick={connect}>Join Chat</button>
          </div>
        )
      }
    </>
  );
}
