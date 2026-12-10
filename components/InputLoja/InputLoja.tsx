"use client";

import { useEffect, useState } from "react";

export default function InputLoja() {
  //estados
  const [search, setText] = useState("");
  const [filteredData, setFilteredData] = useState([]);

  //event handlers
  function filtrar(){
    const result = [];


  }

  //efeitos
  useEffect( filtrar ,[search]);
  return (
    <>
      <input className="bg-amber-500" 
        type="text"
        value={search}
        onChange={(e) => setText(e.target.value)}
      />
    </>
  );
}
