import json,subprocess,wave
C=[('Era bom.\nNinguém avisou\nque piorou.','','k',[], 'Sabe aquele rolê que era bom, e ninguém avisou que piorou?',None),
('O guia que mostra\nse o lugar\ncontinua bom','Rolês em São Paulo','r',['s1'],'O Vingou é um guia de rolês em São Paulo, que mostra se o lugar continua bom.',None),
('Escolha a hora\ne veja os lugares','Bar, samba, balada, parque','w',['alto'],'Você escolhe a hora e a região, e vê os lugares: bar, samba, balada, parque.',None),
('Nota de quem\nfoi de verdade','A visita recente pesa mais','y',['s3'],'A nota vem de quem provou que foi. E a visita recente pesa mais que a antiga.',None),
('Cumpriu?','A casa promete, quem foi confirma','w',['s4'],'A casa prometeu samba às nove? Quem foi conta se ela cumpriu.',None),
('Esquenta:\no papo de quem\nvai hoje','Some no dia seguinte','r',['s5'],'No Esquenta, você conversa com quem vai ao mesmo lugar naquela noite. No dia seguinte, o papo some.',None),
('É dono\nde um lugar?','Perfil grátis','y',['s6'],'É dono de um lugar? O perfil é grátis. Você responde às avaliações, e vê o que precisa melhorar.',None),
('Pagar nunca\nmuda a nota','','k',['s6'],'E pagar nunca muda a nota.',None),
('','','fim',[],'Vingou. Qual vai ser o rolê?',None)]
o=[]
for i,c in enumerate(C):
    subprocess.run(['RHVoice-test','-p','Leticia-F123','-r','94','-o',f'n{i}.wav'],input=c[4].encode(),check=True)
    w=wave.open(f'n{i}.wav');d=w.getnframes()/w.getframerate()
    o.append(dict(t=c[0],s=c[1],bg=c[2],img=c[3],leg=c[4],dur=round(d+(1.0 if i else 1.3)+(2.6 if c[2]=='fim' else 0),2)))
json.dump(o,open('cenas.json','w'),ensure_ascii=False,indent=1);print([x['dur'] for x in o],sum(x['dur'] for x in o))
