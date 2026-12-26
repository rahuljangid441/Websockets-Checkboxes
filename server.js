import { createServer } from "node:http";
import createExpressServer from "./src/index.js";
import { Server } from "socket.io";

import { Publisher,Subscriber,RedisStorage } from "./redis-connection.js";


const CHECKBOX_STATE_KEY = 'checkbox-state';

const rateLimitingHashMap = new Map();

async function main() {
    try {
        const server = createServer(createExpressServer());
        const PORT = process.env.PORT ?? 3000;

        const io = new Server();

        io.attach(server);

        //redis subscriber
        await Subscriber.subscribe('internal-server:checkbox:change');
        
        Subscriber.on('message',(channel,data)=>{
            if(channel === 'internal-server:checkbox:change'){
               

                const {id,checked} = JSON.parse(data);
              
               
                 io.emit('checkbox-updated:server', {
                    id: id,
                    checked: checked
                })


            }
        })

        io.on("connection", async (socket) => {
           

            
         
            //listen to this "checkbox-clicked:client"
            try{
                const existingData = await RedisStorage.get(CHECKBOX_STATE_KEY);
            const checkBoxBoardState = existingData ? JSON.parse(existingData) : [];
            socket.emit('checkbox-board:server', checkBoxBoardState);
            }catch(err){
                console.log('error in getting checkbox state from redis',err);
            }


            socket.on('checkbox-clicked:client', async (data) => {
                console.log('data from the client is ', data);
                if (typeof data !== "object" || data === null || Array.isArray(data)) return;
                if (
                    !Number.isInteger(data.id) ||
                    data.id < 1 ||
                    data.id > 10000
                ) return;
                if (typeof data.checked !== "boolean") return
                
                //rate limiting
                const lastOperationTime = rateLimitingHashMap.get(socket.id);
                if(lastOperationTime){
                    const timeElapsed = Date.now() - lastOperationTime;
                    console.log('See this is the time',timeElapsed);
                    if(timeElapsed < 6 * 1000){
                        socket.emit('server-error:backend',{
                            error: 'Please wait bro'
                        })

                        return;
                    }
                }
                rateLimitingHashMap.set(socket.id,Date.now());
                console.log('map',rateLimitingHashMap);
                
                //update the state
                const existingState = await RedisStorage.get(CHECKBOX_STATE_KEY);
                const stateMap = existingState ? new Map(JSON.parse(existingState)): new Map();
                
                stateMap.set(data.id,data.checked);
                    
                await RedisStorage.set(CHECKBOX_STATE_KEY,JSON.stringify([...stateMap.entries()]));

                //redis publisher
                await Publisher.publish('internal-server:checkbox:change',JSON.stringify(data));

            })
        });





        server.listen(PORT, () => {
            console.log('server is running on port', PORT);
        });
    }
    catch (err) {
        console.log('ERROR IN STARTING THE SERVER');
        process.exit(1);
    }
}

main();