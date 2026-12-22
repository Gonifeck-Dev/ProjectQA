# language: es
Característica: Redimensionar la ventana
  La ventana cambia de tamaño desde la esquina, sin bajar de un mínimo legible
  ni pasar del tamaño del escritorio. En pantallas angostas el Portafolio
  pasa a modo teléfono.

  Antecedentes:
    Dado que abro el Portafolio

  Escenario: Agrandar desde la esquina
    Dado anoto la posición y el tamaño de la ventana "Símbolo de MS-DOS"
    Cuando agrando la ventana "Símbolo de MS-DOS" 100 px de ancho y 60 px de alto desde la esquina
    Entonces la ventana "Símbolo de MS-DOS" creció 100 px de ancho y 60 px de alto

  Escenario: La ventana no baja del mínimo legible
    Cuando achico la ventana "Símbolo de MS-DOS" todo lo posible desde la esquina
    Entonces la ventana "Símbolo de MS-DOS" queda en el mínimo de 280 px de ancho y 180 px de alto

  Escenario: La ventana nunca es más grande que el escritorio
    Dado anoto la posición y el tamaño de la ventana "Símbolo de MS-DOS"
    Cuando agrando la ventana "Símbolo de MS-DOS" hasta la esquina de la pantalla
    Entonces la ventana "Símbolo de MS-DOS" cambió de posición o de tamaño respecto de lo anotado
    Y la ventana "Símbolo de MS-DOS" cabe en el escritorio
    Cuando el navegador cambia a 900 por 600 px
    Entonces la ventana "Símbolo de MS-DOS" cabe en el escritorio

  Escenario: A 767 px el Portafolio pasa a modo teléfono y la ventana no se mueve
    Dado el navegador cambia a 768 por 700 px
    Y anoto la posición y el tamaño de la ventana "Símbolo de MS-DOS"
    Y arrastro la ventana "Símbolo de MS-DOS" -100 px en horizontal y 50 px en vertical
    Y la ventana "Símbolo de MS-DOS" se desplazó -100 px en horizontal y 50 px en vertical
    Cuando el navegador cambia a 767 por 700 px
    Entonces el Portafolio está en modo teléfono
    Dado anoto la posición y el tamaño de la ventana "Símbolo de MS-DOS"
    Cuando arrastro la ventana "Símbolo de MS-DOS" -100 px en horizontal y 50 px en vertical
    Entonces la ventana "Símbolo de MS-DOS" se desplazó 0 px en horizontal y 0 px en vertical

  Escenario: A 768 px el Portafolio sigue en modo escritorio
    Cuando el navegador cambia a 768 por 700 px
    Entonces el Portafolio está en modo escritorio

  # Regresión del issue #7 (cerrado): https://github.com/Gonifeck-Dev/gonifeck-dev.github.io/issues/7
  # Sin redimensionar antes en el mismo escenario: el bug solo ocurría la primera vez.
  @issue-7
  Escenario: La ventana cambia de tamaño mientras se arrastra la esquina
    Dado anoto la posición y el tamaño de la ventana "Símbolo de MS-DOS"
    Cuando arrastro la esquina de la ventana "Símbolo de MS-DOS" 40 px de ancho y 40 px de alto sin soltar
    Entonces la ventana "Símbolo de MS-DOS" creció 40 px de ancho y 40 px de alto

  # Regresión del issue #7 (cerrado): el bug también ocurría desde el borde izquierdo.
  @issue-7
  Escenario: La ventana cambia de tamaño mientras se arrastra el borde izquierdo
    Dado anoto la posición y el tamaño de la ventana "Símbolo de MS-DOS"
    Cuando arrastro el borde izquierdo de la ventana "Símbolo de MS-DOS" 40 px hacia la izquierda sin soltar
    Entonces la ventana "Símbolo de MS-DOS" creció 40 px de ancho y 0 px de alto
    Y la ventana "Símbolo de MS-DOS" se desplazó -40 px en horizontal y 0 px en vertical
