import { useState } from "react";

export default function Contador() {

    const [contador, setContador] = useState(0);

    return (
        <>
        {contador}
        </>
    );

}