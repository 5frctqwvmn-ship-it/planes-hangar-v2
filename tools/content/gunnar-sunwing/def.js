/* Gunnar Viking and Sun Wing (owner, 2026-12-07, from his son's toys): two more of the films' rally racers, each on the kind of plane the toy looks
   like, built in code (buildExtra, buildJung), in plain paint as the rest of the cast. Gunnar: big-hearted and loud, he was an air
   ambulance before he raced; he calls the child "little Viking". Sun Wing, a she: calm, graceful and kind; she calls the child "little star". */
G({id:'extra', build:'extra', faceEyes:'shield', film:'like', name:'Extra 300', short:'Extra 300', character:'Gunnar Viking',
  credit:'Extra 300 built in code for this game',
  note:{en:'Gunnar Viking flies in the big air rally. He is shown here as an Extra 300, a plane built in Germany for aerobatics. It can roll all the way around in less than one second! Before he raced, Gunnar was an air ambulance, so he loves to help.',
        es:'Gunnar Viking vuela en el gran rally aéreo. Aquí es un Extra 300, un avión hecho en Alemania para hacer acrobacias. ¡Puede dar una vuelta completa en menos de un segundo! Antes de correr, Gunnar era una ambulancia aérea, por eso le encanta ayudar.'},
  spec:{span:['26 ft 3 in','8.0 m'],len:['22 ft 10 in','6.95 m'],first:['May 6, 1988','6 de mayo de 1988']},
  paint:{a:'#f1f1ec',b:'#9aa3ad'}, prop:true,
  steps:[
    S('body',P('Fuselage','Fuselaje','body'),null,{en:['Set the fuselage on the bench','Slim, light and very strong. This plane is made for tricks!'],es:['Pon el fuselaje en el banco','Delgado, ligero y muy fuerte. ¡Este avión está hecho para hacer trucos!']}),
    S('wing',P('Wing','Ala','wing'),'^wing',{en:['Slide in the wing','One straight wing, the same on top and underneath, so he flies just as well upside down.'],es:['Mete el ala','Un ala recta, igual por arriba y por abajo, para volar igual de bien de cabeza.']}),
    S('tail',P('Tail','Cola','tail'),'^tail',{en:['Fit the tail','A big rudder for quick turns.'],es:['Pon la cola','Un timón grande para dar vueltas rápidas.']}),
    S('gear',P('Wheels','Ruedas','gear',3),'^gear',{en:['Attach the wheels','Springy legs, and little covers that keep the wheels smooth in the wind.'],es:['Pon las ruedas','Patas con resorte, y cubiertas que ayudan a las ruedas a cortar el viento.']},{gear:true}),
    S('cab',P('Canopy','Cabina','canopy'),'^(cab|glass)',{en:['Close the bubble canopy','A clear bubble, so the pilot can see up, down and all around.'],es:['Cierra la cabina de burbuja','Una burbuja transparente, para que el piloto vea arriba, abajo y alrededor.']}),
    S('prop',P('Propeller','Hélice','prop'),'^prop',{en:['Last part: the propeller','Three blades. Ready to race!'],es:['Última pieza: la hélice','Tres aspas. ¡Listo para la carrera!']})
  ]});
G({id:'jung', build:'jung', fem:true, film:'like', name:'Bücker Jungmeister', short:'Jungmeister', character:'Sun Wing',
  credit:'Jungmeister built in code for this game',
  note:{en:'Sun Wing flies in the big air rally. She is shown here as a Jungmeister, a small biplane built in Germany in 1935. It has two wings, one above the other, and it was one of the best trick planes of its time. Pilots still love to fly it today.',
        es:'Sun Wing vuela en el gran rally aéreo. Aquí es un Jungmeister, un biplano pequeño hecho en Alemania en 1935. Tiene dos alas, una encima de la otra, y fue uno de los mejores aviones de acrobacias de su época. A los pilotos todavía les encanta volarlo.'},
  spec:{span:['21 ft 8 in','6.6 m'],len:['19 ft 8 in','6.0 m'],first:['1935','1935']},
  paint:{a:'#ece6d6',b:'#8a5a2b'}, prop:true,
  steps:[
    S('body',P('Fuselage','Fuselaje','body'),null,{en:['Set the fuselage on the bench','A little round body with one open seat.'],es:['Pon el fuselaje en el banco','Un cuerpo pequeño y redondo con un asiento abierto.']}),
    S('engine',P('Radial engine','Motor radial','engine'),'^engine',{en:['Mount the radial engine','Seven cylinders in a ring, inside a round cover.'],es:['Monta el motor radial','Siete cilindros en círculo, dentro de una cubierta redonda.']}),
    S('lower',P('Lower wing','Ala inferior','wing'),'^lower',{en:['Slide in the lower wing','Center it under the belly so both tips match.'],es:['Mete el ala inferior','Céntrala bajo la panza para que las puntas queden iguales.']}),
    S('upper',P('Struts + upper wing','Montantes y ala superior','struts'),'^upper',{en:['Struts, then the top wing','Two wings, one above the other. That makes her a biplane!'],es:['Montantes y luego el ala de arriba','Dos alas, una encima de la otra. ¡Por eso es un biplano!']}),
    S('tail',P('Tail','Cola','tail'),'^tail',{en:['Fit the round tail','Round and smooth, like the old biplanes.'],es:['Pon la cola redonda','Redonda y suave, como la de los biplanos antiguos.']}),
    S('gear',P('Wheels','Ruedas','gear',3),'^gear',{en:['Attach the wheels','Two wheels in front, and a little one under the tail.'],es:['Pon las ruedas','Dos ruedas adelante y una chiquita bajo la cola.']},{gear:true}),
    S('cab',P('Windscreen','Parabrisas','canopy'),'^(cab|glass)',{en:['Add the little windscreen','It keeps the wind out of the pilot\'s face.'],es:['Pon el parabrisas pequeño','Quita el viento de la cara del piloto.']}),
    S('prop',P('Propeller','Hélice','prop'),'^prop',{en:['Last part: the propeller','Two wooden blades. Give it a spin!'],es:['Última pieza: la hélice','Dos aspas de madera. ¡Dale una vuelta!']})
  ]});
