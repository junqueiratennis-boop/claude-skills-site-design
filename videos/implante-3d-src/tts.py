import certifi; certifi.where=lambda:"/root/.ccr/ca-bundle.crt"
import edge_tts,asyncio,json,subprocess
T={'A':["Como funciona um implante dentário? Vem ver por dentro, passo a passo.",
"Este é um dente natural por dentro: esmalte, dentina e polpa, onde fica o nervo. A raiz prende tudo no osso.",
"Quando o dente é perdido, sobra um espaço. O implante é um parafuso de titânio que substitui a raiz.",
"Passo um: planejamento. A tomografia mostra a altura e a largura do osso, e por onde passa o nervo.",
"Passo dois: anestesia local, e uma pequena abertura na gengiva.",
"Passo três: brocas cada vez mais largas preparam o osso, sempre com irrigação, para não aquecer.",
"Passo quatro: o implante é rosqueado no osso, com força controlada.",
"Passo cinco: tampa de proteção e pontos. Agora é esperar cicatrizar.",
"Passo seis: osseointegração. Em geral, de três a seis meses, o osso cresce e se une ao titânio.",
"Passo sete: o pilar, a peça que liga o implante ao dente novo.",
"Passo oito: a coroa, feita sob medida, é encaixada no pilar. Por fora, parece um dente natural.",
"Depois: escova, fio dental e revisão no dentista. Implante não tem cárie, mas a gengiva em volta pode inflamar."],
'B':["O implante caiu no seio maxilar. E agora? Veja como ele é retirado.",
"O seio maxilar é uma cavidade cheia de ar, logo acima dos dentes de trás. Às vezes, o osso ali é bem fino.",
"Sem osso suficiente para travar, o implante pode subir e cair lá dentro.",
"Primeira regra: não tentar pescar às cegas. Isso pode empurrar o implante ainda mais.",
"Passo um: a tomografia mostra onde ele está. O implante pode mudar de lugar, então o exame precisa ser recente.",
"Passo dois: anestesia, e o cirurgião levanta a gengiva acima dos dentes.",
"Passo três: uma pequena janela é aberta no osso, longe das raízes e do nervo.",
"Passo quatro: pela janela, o cirurgião localiza o implante e retira com uma pinça.",
"Passo cinco: o seio é lavado com soro e inspecionado.",
"Passo seis: a janela é coberta, a comunicação com a boca é fechada, e vêm os pontos.",
"Existe outra via: a endoscopia pelo nariz, feita pelo otorrino. A escolha depende de cada caso.",
"Depois da cirurgia: não assoar o nariz, espirrar de boca aberta, não fumar e não usar canudo.",
"É cirurgia, não se faz em casa. Caiu no seio? Procure logo um bucomaxilo, mesmo sem dor."]}
async def one(k,i,t):
    w=[];b=b''
    async for x in edge_tts.Communicate(t,"pt-BR-AntonioNeural",rate="+4%",boundary="WordBoundary").stream():
        if x["type"]=="audio":b+=x["data"]
        elif x["type"]=="WordBoundary":w.append([round(x["offset"]/1e7,2),round((x["offset"]+x["duration"])/1e7,2),x["text"]])
    open(f"v/{k}{i}.mp3","wb").write(b);subprocess.run(f"ffmpeg -v error -y -i v/{k}{i}.mp3 -ar 48000 -ac 1 v/{k}{i}.wav",shell=True,check=True)
    return dict(text=t,words=w,end=w[-1][1])
async def main():
    s=asyncio.Semaphore(5)
    async def g(*a):
        async with s:return await one(*a)
    o={k:await asyncio.gather(*[g(k,i,t) for i,t in enumerate(L)]) for k,L in T.items()}
    json.dump(o,open("w.json","w"),ensure_ascii=False)
    for k in o:
        for i,x in enumerate(o[k]):print(k,i,x['end'],' '.join(f"{a}:{c}" for a,_,c in x['words']))
asyncio.run(main())
