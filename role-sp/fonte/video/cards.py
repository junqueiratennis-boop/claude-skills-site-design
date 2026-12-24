import json
K=[('r','O Vingou,\nna prática','Rolês em São Paulo'),('y','Escolha\na hora','Manhã, tarde, noite ou madrugada'),('w','Filtre do\nseu jeito','Tipo, vibe, região'),('r','A nota de\nquem foi','E se está subindo ou caindo'),('y','Cumpriu?','O bar promete, quem foi confirma'),('w','Avalie com\num toque','O código do balcão prova a visita'),('r','Esquenta','O papo de quem vai hoje'),('k','Denuncie\nna hora','A mensagem some'),('y','Plano B','A turma vota, o convite muda'),('w','Para o dono','Entenda a nota e responda'),('fim','','')]
D=json.load(open('durs.json'))
json.dump([dict(bg=a,t=b,s=c,img=[1] if a!='fim' else [],dur=D[i]) for i,(a,b,c) in enumerate(K)],open('cenas.json','w'))
