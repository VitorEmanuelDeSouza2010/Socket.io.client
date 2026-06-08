"use client";

import {SubmitEvent, useEffect, useMemo, useState} from "react";
import io from "socket.io-client";

interface Message {
  message: string;
  author: string;
  date: string;
}

export default function Home() {
  const socket = useMemo(() => io(process.env.NEXT_PUBLIC_API_URL), []);

  const [messages, setMessages] = useState([] as Message[]);
  const [author, setAuthor] = useState("");
  const [newMessage, setNewMessage] = useState("");

  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_API_URL);

    socket.on("connect", () => {
      socket.on("message", (data: Message) => {
        setMessages(oldState => [...oldState, data]);
      });
    });

    return () => {
      socket.disconnect();
    }
  }, [socket]);

  function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/messages`, {
      method: "POST",
      headers: {
        "Content-type": "application/json",
      },
      body: JSON.stringify({
        message: newMessage,
        author,
        date: new Date().toISOString(),
      })
    }).catch(() => alert("Erro ao enviar a menagem"))
    .finally(() => setNewMessage(""));
  }

  return (
    <main className="w-screen h-screen bg-orange-500/4 text-orange-500">

      <div>
      <input
        className="w-full text-center"
        placeholder="Autor"
        value={author}
        onChange={(e) => setAuthor(e.target.value)}
        />
        <hr className="mb-4" />
      </div>

      <div className="py-4 h-[90%] overflow-y-auto">
        {messages.map((message, index) => (
          <div key={index}>
            <div></div>
            <div className="bg-orange-700/50 h-0.5 w-full"></div>

            <div className=" bg-orange-950/25 text-2xl text-orange-300">{message.author}</div>

            <div className="bg-orange-700/50 h-0.5 w-full"></div>

            <p className="bg-orange-950/25 text-orange-400">{message.message}</p>

            <div className="bg-orange-700/50 h-0.5 w-full mb-5"></div>
          </div>
        ))}
      </div>

      <div className="h-[5%]">
        <hr className="opacity-50" />
        <form className="flex gap-2" onSubmit={handleSubmit}>
          <input
          className="w-full"
          placeholder="Digite sua mensagem"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          />
          <button
          className="border border-white/50 px-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          type="submit"
          disabled={!newMessage || !author}>
            Enviar
          </button>

        </form>
      </div>
    </main>
  );
}
