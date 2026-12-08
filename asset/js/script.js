const header = document?.querySelector("header")
const cardsContainer = document?.querySelector(".container-cards")
console.log(cardsContainer)
const cards = cardsContainer?.querySelectorAll(".card")
console.log(cards)

cards.forEach(card=>{
    card.addEventListener('click' , function(e){
        console.log("Carte cliqué")
        console.log(card.classList)
        console.log(card.dataset.id)
        cardClic(card.dataset.id)
    } )
})

function cardClic(cardId){
    cardsContainer?.querySelector('.right').classList.remove('right')
    cardsContainer?.querySelector('.center').classList.remove('center')
    cardsContainer?.querySelector('.left').classList.remove('left')
    if(cardId == 1){
        cards[0].classList.add('center')
        cards[1].classList.add('right')
        cards[2].classList.add('left')
    }
    else if(cardId == 2){
        cards[1].classList.add('center')
        cards[2].classList.add('right')
        cards[0].classList.add('left')
    }
    else if(cardId == 3){
        cards[2].classList.add('center')
        cards[0].classList.add('right')
        cards[1].classList.add('left')
    }
}