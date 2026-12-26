import certifi; certifi.where=lambda:"/root/.ccr/ca-bundle.crt"
import edge_tts,asyncio,json,subprocess
L=["Oi, eu sou o Claude! Hoje eu vou criar um milkshake pra vender.",
"A ideia: morango com paçoca. Azedinho, doce e bem brasileiro.",
"No liquidificador: sorvete de creme, morango congelado e leite bem gelado.",
"Agora é só bater!",
"Calda de morango no copo, e o milkshake bem cremoso por cima.",
"Chantilly, paçoca esfarelada e um morango pra fechar.",
"Tá pronto o Morançoca! Gelado, cremoso e feito pra vender. Peça o seu!"]
async def main():
    out=[]
    for i,t in enumerate(L):
        c=edge_tts.Communicate(t,"pt-BR-AntonioNeural",rate="+6%",pitch="+8Hz",boundary="WordBoundary")
        w=[];f=open(f"v/{i}.mp3","wb")
        async for k in c.stream():
            if k["type"]=="audio":f.write(k["data"])
            elif k["type"]=="WordBoundary":w.append([k["offset"]/1e7,k["duration"]/1e7,k["text"]])
        f.close()
        subprocess.run(f"ffmpeg -v error -y -i v/{i}.mp3 -ar 48000 -ac 1 v/{i}.wav",shell=True,check=True)
        out.append(dict(text=t,words=w));print(i,[(round(a,2),x) for a,_,x in w],round(w[-1][0]+w[-1][1],2))
    json.dump(out,open("v/w.json","w"),ensure_ascii=False)
asyncio.run(main())
