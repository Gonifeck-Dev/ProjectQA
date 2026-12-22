# language: es
Característica: Botones de la ventana
  Los botones _ □ X de la barra de título controlan la ventana.

  Antecedentes:
    Dado que abro el Portafolio

  Escenario: Cerrar la ventana con X
    Cuando hago clic en "Cerrar" de la ventana "Símbolo de MS-DOS"
    Entonces no queda ninguna ventana abierta

  Escenario: Minimizar deja la ventana en la barra de tareas
    Cuando hago clic en "Minimizar" de la ventana "Símbolo de MS-DOS"
    Entonces la ventana "Símbolo de MS-DOS" está oculta pero sigue en la página

  Escenario: Maximizar y restaurar
    Dado anoto la posición y el tamaño de la ventana "Símbolo de MS-DOS"
    Cuando hago clic en "Maximizar" de la ventana "Símbolo de MS-DOS"
    Entonces la ventana "Símbolo de MS-DOS" ocupa todo el escritorio
    Cuando hago clic en "Restaurar" de la ventana "Símbolo de MS-DOS"
    Entonces la ventana "Símbolo de MS-DOS" se ve en la posición y el tamaño anotados

  Escenario: Abrir una ventana minimizada la devuelve a donde estaba
    Dado arrastro la ventana "Símbolo de MS-DOS" -120 px en horizontal y 40 px en vertical
    Y anoto la posición y el tamaño de la ventana "Símbolo de MS-DOS"
    Cuando hago clic en "Minimizar" de la ventana "Símbolo de MS-DOS"
    Y abro la app "Símbolo de MS-DOS" desde su ícono del escritorio
    Entonces la ventana "Símbolo de MS-DOS" se ve en la posición y el tamaño anotados

  @smoke
  Escenario: Cerrar la ventana y volver a abrirla desde su ícono
    Cuando hago clic en "Cerrar" de la ventana "Símbolo de MS-DOS"
    Y abro la app "Símbolo de MS-DOS" desde su ícono del escritorio
    Entonces se ve la ventana "Símbolo de MS-DOS"
