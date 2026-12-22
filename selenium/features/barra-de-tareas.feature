# language: es
Característica: Barra de tareas
  El botón de tarea minimiza o restaura su ventana, y el botón de idioma
  cambia el texto sin dejar contenido fuera de la vista.

  Antecedentes:
    Dado que abro el Portafolio

  Escenario: El botón de tarea minimiza y restaura la ventana
    Dado anoto la posición y el tamaño de la ventana "Símbolo de MS-DOS"
    Cuando hago clic en el botón "Símbolo de MS-DOS" de la barra de tareas
    Entonces la ventana "Símbolo de MS-DOS" está oculta pero sigue en la página
    Cuando hago clic en el botón "Símbolo de MS-DOS" de la barra de tareas
    Entonces la ventana "Símbolo de MS-DOS" se ve en la posición y el tamaño anotados

  Esquema del escenario: Cambiar de español a inglés con la ventana de <ancho> px no deja contenido fuera de la vista
    Dado ajusto la ventana "Símbolo de MS-DOS" a <ancho> px de ancho y a la altura mínima sin scroll
    Cuando cambio el idioma desde la barra de tareas
    Entonces todo el contenido de la ventana "MS-DOS Prompt" se ve sin scroll

    Ejemplos:
      | ancho |
      | 640   |
      | 500   |

  @issue-1
  Esquema del escenario: Cambiar de inglés a español con la ventana de <ancho> px no deja contenido fuera de la vista
    Dado cambio el idioma desde la barra de tareas
    Y ajusto la ventana "MS-DOS Prompt" a <ancho> px de ancho y a la altura mínima sin scroll
    Cuando cambio el idioma desde la barra de tareas
    Entonces todo el contenido de la ventana "Símbolo de MS-DOS" se ve sin scroll

    Ejemplos:
      | ancho |
      | 640   |

    # Falla esperada: a 500 px el español ocupa más que el inglés y la ventana no crece.
    # Issue: https://github.com/Gonifeck-Dev/gonifeck-dev.github.io/issues/1
    @known-issue
    Ejemplos:
      | ancho |
      | 500   |

  @smoke
  Escenario: Cambiar el idioma cambia el título de la ventana
    Cuando cambio el idioma desde la barra de tareas
    Entonces se ve la ventana "MS-DOS Prompt"
    Cuando cambio el idioma desde la barra de tareas
    Entonces se ve la ventana "Símbolo de MS-DOS"
