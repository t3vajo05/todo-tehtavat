// Row component takes in item (task) and deleteTask function from App.jsx
export default function Row({item,deleteTask}) {
    return(
        <li>{item.description} <button className='delete-button' onClick={() => deleteTask(item.id)}>Delete</button></li>
    )
}
