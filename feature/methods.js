"use strict";
// Systems Deva Feature Methods
// Copyright ©2000-2026 Quinn Michaels; All rights reserved.  
// Owner Signature Required For Lawful Use.  
// Distributed under VLA:24296120490769123430 LICENSE.md
// Saturday, November 28, 2026 - 6:15:10 AM PST

export default {
  /**************
  method: systems
  params: packet
  describe: The global systems feature that installs with every agent
  ***************/
  systems(packet) {
    return new Promise((resolve, reject) => {
      const systems = this.systems();
      const agent = this.agent();
      const global = [];

      const {restricted} = systems.global
      for (let key in systems.global) {
        if (key === 'restricted') continue; // continue if key restricted.
        
        const item = systems.global[key];
        if (item && typeof item === 'object') {
          const blockId = item.id || key;
          global.push(`::begin:global:${key}:${blockId}`);
          for (let x in item) {
            const val = restricted.find(r => r === x.toLowerCase()) ? '*******' : item[x];
            global.push(`${x}: ${val}`);
          }
          global.push(`::end:global:${key}:${blockId}`);
        } else {
          const val = restricted.find(r => r === key.toLowerCase()) ? '*******' : item;
          global.push(`${key}: ${val}`);
        }
      }

      const concerns = [];
      systems.concerns.forEach((item, index) => {
        concerns.push(`${index + 1}. ${item}`);
      })
    
      const info = [
        '::BEGIN:SYSTEMS',
        '### Client',
        `::begin:client:${systems.client_id}`,
        `id: ${systems.client_id}`,
        `client: ${systems.client_name}`,
        '**concerns**',
        concerns.join('\n'),
        `::end:client:${this.lib.hash(systems)}`,
        '### Global',
        global.join('\n'),
        '::END:SYSTEMS',
      ].join('\n');
      this.question(`${this.askChr}feecting parse ${info}`).then(feecting => {
        return resolve({
          text: feecting.a.text,
          html: feecting.a.html,
          data: systems.concerns,
        });
      }).catch(err => {
        return this.err(err, packet, reject);
      });
    });
  },
};
