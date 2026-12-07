"use client";

import { useState } from "react";

export default function Input() {

  const [text, setText] = useState("");
  const [lista, setList] = useState([]);

  return (
    <>
      <input
        placeholder="Introduz Texto"
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <p>{text}</p>
    </>
  );
}
