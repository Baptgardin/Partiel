const header = document?.querySelector("header")
const cardsContainer = document?.querySelector(".container-cards")
const cards = cardsContainer?.querySelectorAll(".card")
const textContainer = cardsContainer?.querySelector(".text-container")

window.addEventListener('scroll', () => {
  if (window.scrollY > 100) {
    header.classList.remove('est-invisible');
  } else {
    header.classList.add('est-invisible');
  }
});


cards.forEach(card=>{
    card.addEventListener('click' , function(e){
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
        textContainer.style.setProperty('--shift' , '0%')
    }
    else if(cardId == 2){
        cards[1].classList.add('center')
        cards[2].classList.add('right')
        cards[0].classList.add('left')
        textContainer.style.setProperty('--shift' , '-100%')
    }
    else if(cardId == 3){
        cards[2].classList.add('center')
        cards[0].classList.add('right')
        cards[1].classList.add('left')
        textContainer.style.setProperty('--shift' , '-200%')
    }
}