# language: es
Característica: Mover la ventana
  La ventana se arrastra por su barra de título, nunca se pierde
  (siempre quedan al menos 80 px visibles; por la izquierda, los botones más 80 px) y recuerda su posición.

  Antecedentes:
    Dado que abro el Portafolio

  @smoke
  Escenario: Arrastrar la ventana por la barra de título
    Dado anoto la posición y el tamaño de la ventana "Símbolo de MS-DOS"
    Cuando arrastro la ventana "Símbolo de MS-DOS" -100 px en horizontal y 50 px en vertical
    Entonces la ventana "Símbolo de MS-DOS" se desplazó -100 px en horizontal y 50 px en vertical

  Esquema del escenario: La ventana no se pierde al arrastrarla al borde <borde>
    Dado anoto la posición y el tamaño de la ventana "Símbolo de MS-DOS"
    Cuando arrastro la ventana "Símbolo de MS-DOS" hasta el borde <borde> de la pantalla
    Entonces la ventana "Símbolo de MS-DOS" cambió de posición o de tamaño respecto de lo anotado
    Y quedan al menos 80 px visibles de la ventana "Símbolo de MS-DOS"

    Ejemplos:
      | borde     |
      | derecho   |
      | inferior  |
      | superior  |

  Escenario: La ventana no se pierde al arrastrarla al borde izquierdo
    Dado anoto la posición y el tamaño de la ventana "Símbolo de MS-DOS"
    Cuando arrastro la ventana "Símbolo de MS-DOS" hasta el borde izquierdo de la pantalla
    Entonces la ventana "Símbolo de MS-DOS" cambió de posición o de tamaño respecto de lo anotado
    Y quedan visibles los botones más 80 px de la ventana "Símbolo de MS-DOS"

  Escenario: Recargar mantiene la posición
    Dado arrastro la ventana "Símbolo de MS-DOS" -100 px en horizontal y 50 px en vertical
    Y anoto la posición y el tamaño de la ventana "Símbolo de MS-DOS"
    Cuando recargo la página cuando se guardó la posición de la ventana "Símbolo de MS-DOS"
    Entonces la ventana "Símbolo de MS-DOS" se ve en la posición y el tamaño anotados

  Escenario: Una posición y un tamaño absurdos guardados se acomodan
    Dado que el escritorio guardado es:
      """
      {"windows":[{"id":"about","z":1,"minimized":false,"maximized":false,"position":{"x":99999,"y":99999},"size":{"width":99999,"height":99999}}],"activeId":"about"}
      """
    Entonces la ventana "Símbolo de MS-DOS" cabe en el escritorio
    Y quedan al menos 80 px visibles de la ventana "Símbolo de MS-DOS"

  Escenario: Un escritorio guardado dañado se ignora
    Dado que el escritorio guardado es:
      """
      {"windows": [esto no es JSON
      """
    Entonces la ventana "Símbolo de MS-DOS" cabe en el escritorio
    Y quedan al menos 80 px visibles de la ventana "Símbolo de MS-DOS"
