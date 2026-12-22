# language: es
Característica: Inicio del Portafolio
  Al entrar, la ventana aparece con su tamaño final: no salta cuando terminan de cargar las fuentes.

  # Regresión del issue #5 (cerrado): https://github.com/Gonifeck-Dev/gonifeck-dev.github.io/issues/5
  Escenario: La ventana no cambia de tamaño cuando terminan de cargar las fuentes
    Dado que la red del navegador es lenta
    Cuando abro el Portafolio y anoto el tamaño de la ventana "Símbolo de MS-DOS" apenas aparece
    Y terminan de cargar las fuentes
    Entonces la ventana "Símbolo de MS-DOS" se ve en la posición y el tamaño anotados
